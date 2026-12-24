
# Build stage
FROM maven:3.9-eclipse-temurin-21 AS build

WORKDIR /app

# Configure Google Cloud Maven Central mirror
RUN mkdir -p /root/.m2 && \
    printf '%s\n' \
    '<settings xmlns="http://maven.apache.org/SETTINGS/1.0.0">' \
    '  <mirrors>' \
    '    <mirror>' \
    '      <id>google-central-mirror</id>' \
    '      <name>Google Cloud Maven Central Mirror</name>' \
    '      <url>https://maven-central.storage-download.googleapis.com/maven2</url>' \
    '      <mirrorOf>central</mirrorOf>' \
    '    </mirror>' \
    '  </mirrors>' \
    '</settings>' \
    > /root/.m2/settings.xml

COPY pom.xml .
COPY src ./src

RUN mvn -s /root/.m2/settings.xml -B clean package -DskipTests

# Run stage
FROM eclipse-temurin:21-jre

WORKDIR /app

COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080

CMD ["java", "-jar", "app.jar"]
